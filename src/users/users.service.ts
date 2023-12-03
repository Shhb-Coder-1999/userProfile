import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './users.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}
  async register(userInformation: User) {
    return await this.userModel.create(userInformation);
  }
  async findOne(username: string): Promise<User | undefined> {
    return this.userModel.findOne({ username: username }).exec();
  }
  attachChartsInformation(userId: string, chartId: string, chartProperty: any) {
    throw new Error('Method not implemented.');
  }
  getChartsInformation(userId: string, chartId: string) {
    throw new Error('Method not implemented.');
  }
  getUsersAlgorithms(algorithmsId: string) {
    throw new Error('Method not implemented.');
  }
}
