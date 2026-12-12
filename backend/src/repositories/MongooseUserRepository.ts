import { IUserDocument, UserModel } from '../models/User';
import {
  CreateUserInput,
  IUserRepository,
  UserRecord,
} from './IUserRepository';

function toUserRecord(doc: IUserDocument): UserRecord {
  return {
    id: String(doc._id),
    name: doc.name,
    email: doc.email,
    passwordHash: doc.passwordHash,
    role: doc.role,
    createdAt: doc.createdAt,
  };
}

export class MongooseUserRepository implements IUserRepository {
  async findByEmail(email: string): Promise<UserRecord | null> {
    const doc = await UserModel.findOne({ email: email.toLowerCase().trim() });
    return doc ? toUserRecord(doc) : null;
  }

  async findById(id: string): Promise<UserRecord | null> {
    const doc = await UserModel.findById(id);
    return doc ? toUserRecord(doc) : null;
  }

  async create(data: CreateUserInput): Promise<UserRecord> {
    const doc = await UserModel.create({
      name: data.name.trim(),
      email: data.email.toLowerCase().trim(),
      passwordHash: data.passwordHash,
      role: data.role ?? 'user',
    });
    return toUserRecord(doc);
  }

  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await UserModel.findByIdAndUpdate(id, { passwordHash });
  }
}
