import { Model, Column, Table, DataType } from 'sequelize-typescript';

@Table
export class Movie extends Model {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  id?: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  title!: string;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  description!: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  releaseDate?: Date;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  director?: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  producer?: string;
}
