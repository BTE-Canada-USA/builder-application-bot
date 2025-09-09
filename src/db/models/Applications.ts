import {Column, CreatedAt, DeletedAt, HasMany, Model, Table, UpdatedAt} from "sequelize-typescript";
import ApplicationResponses from "./ApplicationResponses";

@Table
export default class Applications extends Model {
    @Column
    userId: string;

    @Column
    channelId: string;

    @Column
    status: number;

    @HasMany(() => ApplicationResponses, {
        onDelete: 'CASCADE'
    })
    responses: ApplicationResponses[];

    @CreatedAt
    createdAt: Date;

    @UpdatedAt
    updatedAt: Date;

    @DeletedAt
    deletedAt: Date;
}

