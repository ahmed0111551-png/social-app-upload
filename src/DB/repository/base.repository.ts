import { Model } from 'mongoose';
import { id } from '../../common/validation/validation';

export class Repository {
  constructor(private m: Model<any>) {}
  create(data: object) {
    return this.m.create(data);
  }
  findById(id: any) {
    return this.m.findById(id);
  }
  findOne(filter: object) {
    return this.m.findOne(filter);
  }
  find(filter: object, page = 1, limit = 20) {
    return this.m
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
  }
  update(id: any, data: object) {
    return this.m.findByIdAndUpdate(id, data, { new: true });
  }
  delete(id: any) {
    return this.m.findByIdAndDelete(id);
  }
  deleteMany(filter: object) {
    return this.m.deleteMany(filter);
  }
}
