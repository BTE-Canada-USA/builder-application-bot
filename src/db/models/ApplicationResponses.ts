import {BelongsTo, Column, CreatedAt, ForeignKey, Model, Table, UpdatedAt} from "sequelize-typescript";
import Applications from "./Applications";

@Table
export default class ApplicationResponses extends Model {
    @Column
    field: string

    @Column
    value: string

    @ForeignKey(() => Applications)
    @Column
    applicationId: number;

    @BelongsTo(() => Applications)
    application: Applications;

    @CreatedAt
    createdAt: Date;

    @UpdatedAt
    updatedAt: Date;
}

