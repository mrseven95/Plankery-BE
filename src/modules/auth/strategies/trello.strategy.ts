// implement trello strategy

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy as TrelloStrategyBase } from 'passport-trello';
import { Request } from 'express';

export interface TrelloProfile {
  id: string;
  username: string;
  displayName: string;
  emails: { value: string }[];
  _raw: string;
  _json: {
    id: string;
    username: string;
    displayName: string;
    emails: { value: string }[];
    avatarUrl: string;
    email?: string;
  };
}

export interface TrelloAuthPayload {
  trelloId: string;
  trelloUsername?: string;
  trelloFullName?: string;
  trelloEmail?: string;
  trelloAvatarUrl?: string;
  currentUserId?: string;
  accessToken: string;
  tokenSecret: string;
  rawProfile?: unknown;
}

@Injectable()
export class TrelloStrategy extends PassportStrategy(TrelloStrategyBase, 'trello') {
  constructor(private configService: ConfigService) {
    const key = configService.get<string>('trello.key');
    const secret = configService.get<string>('trello.secret');
    const callbackUrl = configService.get<string>('trello.callbackUrl');
    if (!key || !secret || !callbackUrl) {
      throw new Error('Trello configuration is not configured');
    }

    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    super({
      consumerKey: key,
      consumerSecret: secret,
      callbackURL: callbackUrl,
      passReqToCallback: true,
      trelloParams: {
        scope: 'read,write,account',
        name: 'MyApp',
        expiration: 'never',
      },
    });
  }

  validate(
    req: Request,
    token: string,
    tokenSecret: string,
    profile: TrelloProfile,
    done: (err: Error | null, user?: TrelloAuthPayload) => void,
  ): void {
    try {
      console.log('trello profile', profile);
      const currentUser: unknown = (req as unknown as { user?: { _id?: string; id?: string } }).user;
      let currentUserId: string | undefined;
      if (currentUser && typeof currentUser === 'object') {
        const maybeUser = currentUser as { _id?: string; id?: string };
        currentUserId =
          (typeof maybeUser._id === 'string' ? maybeUser._id : undefined) ||
          (typeof maybeUser.id === 'string' ? maybeUser.id : undefined);
      }

      const emails = Array.isArray(profile?.emails) ? profile.emails : [];

      const email = emails.length > 0 && typeof emails[0]?.value === 'string' ? emails[0].value : undefined;

      const user: TrelloAuthPayload = {
        trelloId: profile?.id,
        trelloUsername: profile?.username,
        trelloFullName: profile?.displayName,
        trelloEmail: email,
        trelloAvatarUrl: profile?._json?.avatarUrl,
        currentUserId,
        accessToken: token,
        tokenSecret,
      };

      done(null, user);
    } catch (error) {
      done(error as Error);
    }
  }
}
