import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class TrelloAuthGuard extends AuthGuard('trello') {}
