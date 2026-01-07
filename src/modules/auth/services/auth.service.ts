import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { randomBytes } from 'crypto';
import { getUserId } from '../../../common/helper/utils';
import { IUserWithoutPassword } from '../../user/interfaces/user.interface';
import { UserService } from '../../user/services/user.service';
import { AuthResponseDto } from '../dtos/auth-response.dto';
import { LoginDto } from '../dtos/login.dto';
import { RegisterDto } from '../dtos/register.dto';
import { TrelloAuthPayload } from '../strategies/trello.strategy';

export interface JwtPayload {
  email: string;
  sub: string;
}

@Injectable()
export class AuthService {
  private readonly accessTokenExpiresIn: string;
  private readonly refreshTokenExpiresIn: string;
  private readonly refreshSecret: string;

  constructor(
    private userService: UserService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {
    this.accessTokenExpiresIn = this.configService.get<string>('jwt.expiresIn') ?? '15m';
    this.refreshTokenExpiresIn = this.configService.get<string>('jwt.refreshExpiresIn') ?? '7d';
    this.refreshSecret =
      this.configService.get<string>('jwt.refreshSecret') ??
      this.configService.get<string>('jwt.secret') ??
      'your-super-secret-jwt-key-here';
  }

  private buildAuthResult(user: IUserWithoutPassword): AuthResponseDto & { refreshToken: string } {
    const userId = getUserId(user);
    const payload: JwtPayload = { email: user.email, sub: userId };

    const trelloAccessToken = user.trelloAccessToken;

    const accessToken = this.jwtService.sign(payload, {
      expiresIn: this.accessTokenExpiresIn,
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: this.refreshSecret,
      expiresIn: this.refreshTokenExpiresIn,
    });

    return {
      access_token: accessToken,
      refreshToken,
      user: {
        id: userId,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        trelloAccessToken: trelloAccessToken ?? '',
      },
    };
  }

  async register(registerDto: RegisterDto): Promise<AuthResponseDto> {
    const user = await this.userService.create(registerDto);
    return this.buildAuthResult(user as unknown as IUserWithoutPassword);
  }

  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.buildAuthResult(user as unknown as IUserWithoutPassword);
  }

  async validateUser(email: string, password: string): Promise<IUserWithoutPassword | null> {
    const user = await this.userService.findByEmail(email);
    if (user && (await this.userService.validatePassword(password, user.password))) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      const userObj = user.toObject();
      // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-unsafe-assignment
      const { password, ...result } = userObj;
      return result as IUserWithoutPassword;
    }
    return null;
  }

  async loginWithTrello(trelloPayload: TrelloAuthPayload): Promise<AuthResponseDto> {
    if (!trelloPayload.trelloId) {
      throw new UnauthorizedException('Invalid Trello profile');
    }

    const { trelloId, trelloEmail, trelloFullName, trelloUsername, trelloAvatarUrl, accessToken } = trelloPayload;

    let user =
      (await this.userService.findByTrelloId(trelloId)) ||
      (trelloEmail ? await this.userService.findByEmail(trelloEmail) : null);

    if (!user) {
      if (!trelloEmail || !trelloFullName) {
        throw new UnauthorizedException('Cannot create user from Trello profile');
      }

      const [firstName, ...rest] = trelloFullName.split(' ');
      const lastName = rest.join(' ') || firstName;

      const randomPassword = randomBytes(16).toString('hex');

      user = await this.userService.create({
        email: trelloEmail,
        password: randomPassword,
        firstName,
        lastName,
      } as RegisterDto);
    }

    let shouldSave = false;

    if (!user.trelloId) {
      user.trelloId = trelloId;
      shouldSave = true;
    }

    if (trelloUsername && user.trelloUsername !== trelloUsername) {
      user.trelloUsername = trelloUsername;
      shouldSave = true;
    }

    if (trelloFullName && user.trelloFullName !== trelloFullName) {
      user.trelloFullName = trelloFullName;
      shouldSave = true;
    }

    if (trelloAvatarUrl && user.trelloAvatarUrl !== trelloAvatarUrl) {
      user.trelloAvatarUrl = trelloAvatarUrl;
      shouldSave = true;
    }

    if (accessToken && user.trelloAccessToken !== accessToken) {
      user.trelloAccessToken = accessToken;
      shouldSave = true;
    }

    if (shouldSave) {
      await user.save();
    }

    return this.buildAuthResult(user as unknown as IUserWithoutPassword);
  }

  async issueTokenPairForUser(userId: string): Promise<AuthResponseDto & { refreshToken: string }> {
    const user = await this.userService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return this.buildAuthResult(user as unknown as IUserWithoutPassword);
  }

  async refreshTokens(refreshToken: string): Promise<AuthResponseDto & { refreshToken: string }> {
    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(refreshToken, {
        secret: this.refreshSecret,
      });

      const user = await this.userService.findById(payload.sub);
      if (!user) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      return this.buildAuthResult(user as unknown as IUserWithoutPassword);
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }
}
