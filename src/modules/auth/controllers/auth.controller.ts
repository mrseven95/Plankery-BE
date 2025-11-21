import { Controller, Post, Body, UseGuards, Get, Request, Res, Req, UnauthorizedException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import type { Request as ExpressRequest, Response as ExpressResponse } from 'express';
import { AuthService } from '../services/auth.service';
import { LoginDto } from '../dtos/login.dto';
import { RegisterDto } from '../dtos/register.dto';
import { AuthResponseDto } from '../dtos/auth-response.dto';
import { LocalAuthGuard } from '../guards/local-auth.guard';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '../interfaces/request.interface';
import { TrelloAuthGuard } from '../guards/trello-auth.guard';
import { TrelloAuthPayload } from '../strategies/trello.strategy';
import { ConfigService } from '@nestjs/config';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService, private configService: ConfigService) {}  

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({
    status: 201,
    description: 'User successfully registered',
    type: AuthResponseDto,
  })
  @ApiResponse({ status: 409, description: 'User already exists' })
  async register(
    @Body() registerDto: RegisterDto,
    @Res({ passthrough: true }) res: ExpressResponse,
  ): Promise<AuthResponseDto> {
    const { access_token, user } = await this.authService.register(registerDto);
    const { refreshToken } = await this.authService.issueTokenPairForUser(user.id);

    this.setAuthCookies(res, access_token, refreshToken);

    return { access_token, user };
  }

  @UseGuards(LocalAuthGuard)
  @Post('login')
  @ApiOperation({ summary: 'Login user' })
  @ApiResponse({
    status: 200,
    description: 'User successfully logged in',
    type: AuthResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(@Body() loginDto: LoginDto, @Res({ passthrough: true }) res: ExpressResponse): Promise<AuthResponseDto> {
    const { access_token, user } = await this.authService.login(loginDto);
    const { refreshToken } = await this.authService.issueTokenPairForUser(user.id);

    this.setAuthCookies(res, access_token, refreshToken);

    return { access_token, user };
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user profile' })
  @ApiResponse({
    status: 200,
    description: 'User profile retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  getProfile(@Request() req: AuthenticatedRequest) {
    return req.user;
  }

  @UseGuards(TrelloAuthGuard)
  @Get('trello')
  @ApiOperation({ summary: 'Start Trello login' })
  @ApiResponse({ status: 302, description: 'Redirect to Trello login' })
  trelloLogin() {
    return;
  }

  @UseGuards(TrelloAuthGuard)
  @Get('trello/callback')
  @ApiOperation({ summary: 'Callback from Trello login' })
  @ApiResponse({
    status: 200,
    description: 'Trello login successful',
    type: AuthResponseDto,
  })
  async trelloCallback(
    @Request() req: { user: TrelloAuthPayload },
    @Res({ passthrough: true }) res: ExpressResponse,
  ) {
    const { access_token, user } = await this.authService.loginWithTrello(req.user);
    const { refreshToken } = await this.authService.issueTokenPairForUser(user.id);

    this.setAuthCookies(res, access_token, refreshToken);

    const clientAppUrl = this.configService.get<string>('app.clientAppUrl');
    return res.redirect(clientAppUrl!);
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Refresh authentication tokens' })
  @ApiResponse({
    status: 200,
    description: 'Tokens refreshed successfully',
    type: AuthResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Invalid or expired refresh token' })
  async refresh(
    @Req() req: ExpressRequest,
    @Res({ passthrough: true }) res: ExpressResponse,
  ): Promise<AuthResponseDto> {
    const refreshToken = req.cookies?.refresh_token as string;

    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token not found');
    }

    const { access_token, user, refreshToken: newRefreshToken } = await this.authService.refreshTokens(refreshToken);

    this.setAuthCookies(res, access_token, newRefreshToken);

    return { access_token, user };
  }

  @Post('logout')
  @ApiOperation({ summary: 'Logout user' })
  @ApiResponse({ status: 200, description: 'User successfully logged out' })
  logout(@Res({ passthrough: true }) res: ExpressResponse): { success: boolean } {
    this.clearAuthCookies(res);
    return { success: true };
  }

  private setAuthCookies(res: ExpressResponse, accessToken: string, refreshToken: string): void {
    const isProduction = process.env.NODE_ENV === 'production';

    res.cookie('access_token', accessToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProduction,
      maxAge: 15 * 60 * 1000, // 15 minutes
    });

    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProduction,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
  }

  private clearAuthCookies(res: ExpressResponse): void {
    const isProduction = process.env.NODE_ENV === 'production';

    res.clearCookie('access_token', {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProduction,
    });

    res.clearCookie('refresh_token', {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProduction,
    });
  }
}
