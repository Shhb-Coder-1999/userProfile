import { Injectable } from '@nestjs/common';
import { UsersService } from './users/users.service';
import { ConfigService } from '@nestjs/config';
@Injectable()
export class AppService {
  adminPwd: string;
  adminUsername: string;
  constructor(
    private usersService: UsersService,
    private configService: ConfigService,
  ) {
    this.adminUsername = configService.get('profile.adminUsername');
    this.adminPwd = configService.get('profile.adminPwd');
  }
  getHello(): { key: string } {
    return { key: 'hello, world!' };
  }
  async initAdmin() {
    try {
      await this.usersService.register({
        username: this.adminUsername || 'admin',
        password: this.adminPwd || 'admin1234',
        role: 'admin',
        charts: {},
        algorithms: {},
      });
    } catch (error) {
      console.log(error);
    }
  }
}
