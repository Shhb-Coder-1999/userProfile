import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './users.schema';
import { AlgorithmService } from 'src/algorithm/algorithm.service';
import { Algorithm } from 'src/algorithm/algorithm.schema';
import { ProcessorService } from '../Processor/processor.service';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    private algorithmService: AlgorithmService,
    private processorService: ProcessorService,
  ) {}

  async register(userInformation: User) {
    return await this.userModel.create(userInformation);
  }
  async deleteUser(userId: any) {
    return await this.userModel.findOneAndDelete({ username: userId });
  }

  async findOne(username: string): Promise<User | undefined> {
    return await this.userModel.findOne({ username: username }).exec();
  }
  async getAll() {
    return await this.userModel.find({}).exec();
  }
  async attachChartsIndicator(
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
  async attachAlgorithmFlowChart(
    userId: string,
    chartId: string,
    algorithmId: any,
  ) {
    let result;
    // this.performTransaction(async () => {
    const algorithmBody = await this.algorithmService.getUserAlgorithm(
      userId,
      algorithmId,
    );
    if (algorithmBody) {
      const [chartName, period] = chartId.split('-');
      await this.processorService.run(userId, algorithmId, chartName, period);

      const algorithmPath = chartId + '.algorithms';
      // eslint-disable-next-line prefer-const
      result = await this.userModel.findOneAndUpdate(
        { username: userId },
        {
          $set: {
            charts: {
              [algorithmPath]: {
                [algorithmId]: 'running',
              },
            },
          },
        },
        {
          upsert: true,
          projection: {
            username: 1,
            ['charts.' + chartId]: 1,
            _id: 0,
          },
        },
      );
      return result;
    }
    throw new BadRequestException();
  }

  async detachAlgorithm(userId: string, chartId: string, algorithmId: string) {
    const chartKeyPath = 'charts.' + chartId + '.algorithms.' + algorithmId;
    // this.performTransaction(()=>{
    const result = await this.userModel.findOne(
      {
        username: userId,
        [chartKeyPath]: { $exists: true },
      },
      {
        username: 1,
        [chartKeyPath]: 1,
      },
    );
    const processId = result.charts[chartId].algorithms[algorithmId];
    const responseProcessorService = await this.processorService.stop(
      processId,
    );
    await this.userModel.findOneAndDelete({
      username: userId,
      [chartKeyPath]: { $exists: true },
    });
    //});
    return responseProcessorService;
  }
  async getAllRunningAlgorithm() {
    return await this.algorithmService.getAllRunningAlgorithm();
  }
  async getChartsInformation(userId: string, chartId: string) {
    const result = await this.userModel.findOne(
      {
        username: userId,
        ['charts.' + chartId]: { $exists: true },
      },
      { username: 1, ['charts.' + chartId]: 1, _id: 0 },
    );
    return result?.charts?.[chartId] || {};
  }

  async getUsersAlgorithms(userId: string) {
    return await this.algorithmService.getUsersAlgorithms(userId);
  }
  async getUserAlgorithm(userId: string, algorithmId: string) {
    return await this.algorithmService.getUserAlgorithm(userId, algorithmId);
  }
  async updateUsersAlgorithm(
    userId: string,
    algorithmId: string,
    algorithm: Algorithm,
  ) {
    const algorithmKey = `algorithms.${algorithmId}`;
    const foundUser = await this.userModel.findOne({
      username: userId,
      [algorithmKey]: true,
    });
    if (foundUser?.username) {
      await this.processorService.create(userId, algorithmId, algorithm);
      return await this.algorithmService.update(userId, algorithm);
    }
    throw new BadRequestException();
  }

  async createUserAlgorithm(
    userId: string,
    algorithmId: string,
    algorithm: Record<string, any>,
  ) {
    const newAlgorithm = {
      username: userId,
      name: algorithmId,
      body: algorithm,
    };
    await this.processorService.create(userId, algorithmId, algorithm);
    let result;
    try {
      result = await this.algorithmService.create(newAlgorithm);
    } catch (error) {
      if (error.code == 11000) {
        throw new ConflictException();
      }
      throw new InternalServerErrorException();
    }
    await this.userModel.updateOne(
      {
        username: userId,
      },
      {
        $set: {
          ['algorithms.' + algorithmId]: true,
        },
      },
    );
    return {
      name: result.name,
      username: result.username,
    };
  }

  async removeUsersAlgorithm(userId: string, algorithmId: string) {
    await this.algorithmService.remove(userId, algorithmId);
    return {
      status: 'success',
    };
  }

  private async performTransaction(
    transaction: () => Promise<Record<string, any>>,
  ) {
    const session = await this.userModel.startSession();
    let result;
    try {
      result = await session.withTransaction(async () => {
        const result = await transaction();
        return result;
      });
      //
    } catch (error) {
      throw new InternalServerErrorException();
    } finally {
      await session.endSession();
      return result;
    }
  }
}
