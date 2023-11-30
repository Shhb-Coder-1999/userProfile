<<<<<<< Updated upstream

import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
=======
import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
>>>>>>> Stashed changes
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}
  #encrypt(plain: string): string {
    return plain; // temporary
    //  return bycript(plain);
  }
  #isPassesEqual(expected: string, actual: string): boolean {
    return expected == this.#encrypt(actual);
  }
  async signIn(username, pass) {
    const user = await this.usersService.findOne(username);
    if (!this.#isPassesEqual(user?.password, pass)) {
      throw new UnauthorizedException();
    }
    const payload = { username: user.username };
    return {
      access_token: await this.jwtService.signAsync(payload),
    };
  }
  async signUp(username: string, pass: string, confirm: string) {
    const user = await this.usersService.findOne(username);
    if (user) {
      throw new ConflictException();
    }
    if (pass == confirm) {
      const newUser = { username, password: this.#encrypt(pass) };
      const tmpResult = await this.usersService.register(newUser);
<<<<<<< Updated upstream
      const payload = { username: tmpResult.username };
=======
      const access_token =  await this.jwtService.signAsync(newUser);
      const payload = { username: tmpResult.username, access_token };
>>>>>>> Stashed changes
      return payload;
    }
    throw new BadRequestException(); // confirmation doesn't matched
  }
}
