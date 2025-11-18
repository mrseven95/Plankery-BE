import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../../user/services/user.service';
import { LoginDto } from '../dtos/login.dto';
import { RegisterDto } from '../dtos/register.dto';
import { AuthResponseDto } from '../dtos/auth-response.dto';
import { IUserWithoutPassword } from '../../user/interfaces/user.interface';
import { getUserId } from '../../../common/helper/utils';
import { TrelloAuthPayload } from '../strategies/trello.strategy';
import { randomBytes } from 'crypto';

export interface JwtPayload {
  email: string;
  sub: string;
}

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto): Promise<AuthResponseDto> {
    const user = await this.userService.create(registerDto);
    const userId = getUserId(user);
    const payload: JwtPayload = { email: user.email, sub: userId };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: userId,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    };
  }

  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const userId = user._id?.toString() || user.id || '';
    const payload: JwtPayload = { email: user.email, sub: userId };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: userId,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    };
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

    const userId = getUserId(user);
    const payload: JwtPayload = { email: user.email, sub: userId };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: userId,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    };
  }
}
