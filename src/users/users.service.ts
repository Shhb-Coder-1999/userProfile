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
    return await this.userModel.findOne({ username: username }).exec();
  }
  async attachChartsInformation(
    userId: string,
    chartId: string,
    chartProperty: any,
  ) {
    const result = await this.userModel
      .findOneAndUpdate(
        { username: userId },
        { $set: { charts: { [chartId]: chartProperty } } },
        {
          upsert: true,
          projection: {
            username: 1,
            ['charts.' + chartId]: 1,
            _id: 0,
          },
        },
      )
      .exec();
    return result;
  }
  async getChartsInformation(userId: string, chartId: string) {
    const result = await this.userModel.findOne(
      {
        username: userId,
        ['charts.' + chartId]: { $exists: true },
      },
      { username: 1, ['charts.' + chartId]: 1, _id: 0 },
    );
    return result;
  }
  getUsersAlgorithms(algorithmsId: string) {
    throw new Error('Method not implemented.');
  }
}
