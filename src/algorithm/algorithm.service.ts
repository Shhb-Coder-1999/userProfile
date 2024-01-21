import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Algorithm } from './algorithm.schema';

@Injectable()
export class AlgorithmService {
  constructor(
    @InjectModel(Algorithm.name) private algorithmModel: Model<Algorithm>,
  ) {}

  async create(algorithm: Algorithm) {
    return await this.algorithmModel.create(algorithm);
  }

  async findOne(algorithmName: string) {
    return await this.algorithmModel.findOne({ name: algorithmName });
  }

  async getAll() {
    return await this.algorithmModel.find({});
  }
  async getUserAlgorithm(userId: string, algorithmId: string) {
    return (
      (await this.algorithmModel.findOne({
        name: algorithmId,
        username: userId,
      })) || {}
    );
  }

  async getUsersAlgorithms(userId: string) {
    return await this.algorithmModel.find(
      { username: userId },
      {
        name: 1,
      },
    );
  }

  async update(userId: string, algorithm: Algorithm) {
    return await this.algorithmModel.findOneAndUpdate(
      { username: userId, name: algorithm.name },
      { $set: { body: algorithm } },
      { upsert: true },
    );
  }

  async remove(userId: string, algorithmId: string) {
    return await this.algorithmModel.findOneAndDelete({
      username: userId,
      name: algorithmId,
    });
  }

  async getAllRunningAlgorithm() {
    const algorithmsKeyPath = '$charts.algorithms';
    return await this.algorithmModel.find(
      {},
      {
        username: 1,
        [algorithmsKeyPath]: 1,
      },
    );
  }
}
