import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './users.schema';
import { AlgorithmService } from 'src/algorithm/algorithm.service';
import { Algorithm } from 'src/algorithm/algorithm.schema';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    private algorithmService: AlgorithmService,
  ) {}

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

  async getUsersAlgorithms(userId: string) {
    return await this.algorithmService.getUsersAlgorithms(userId);
  }
  async getUserAlgorithm(userId: string, algorithmId: string) {
    return await this.algorithmService.getUserAlgorithms(userId, algorithmId);
  }
  async updateUsersAlgorithm(
    userId: string,
    algorithmId: string,
    algorithm: Algorithm,
  ) {
    const algorithmKey = `algorithms.${algorithmId}`
    const foundUser = await this.userModel.findOne({
      username: userId,
      [algorithmKey]: {
        $exists: true,
      },
    });
    if (foundUser) {
      return await this.algorithmService.update(userId, algorithm);
    }
    throw new BadRequestException();
  }

  async removeUsersAlgorithm(userId: string, algorithmId: string) {
    return await this.algorithmService.remove(userId, algorithmId);
  }
}
