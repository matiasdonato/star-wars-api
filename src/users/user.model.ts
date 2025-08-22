import { Column, Model, Table, DataType, IsEmail } from 'sequelize-typescript';

@Table({ timestamps: true })
export class User extends Model<User> {
  @Column({ type: DataType.STRING, unique: true, validate: { len: [0, 150] } })
  username: string;

  @IsEmail
  @Column({ type: DataType.STRING, unique: true, validate: { len: [0, 255] } })
  email: string;

  @Column({ type: DataType.STRING(255) })
  password: string;

  @Column({ type: DataType.STRING, validate: { len: [0, 50] } })
  role: string;
}
