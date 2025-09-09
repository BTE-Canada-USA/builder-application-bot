import ApplicationBot from "./ApplicationBot";
import {Sequelize} from "sequelize-typescript";
import process from "process";
import Applications from "./db/models/Applications";
import ApplicationResponses from "./db/models/ApplicationResponses";


require('dotenv').config()
const env = process.env.NODE_ENV || 'development';

async function main() {
    // setup sequelize
    const sequelize = new Sequelize({
        username: process.env.PROD_DB_USERNAME || "root",
        password: process.env.PROD_DB_PASSWORD || "password",
        database: process.env.PROD_DB_NAME || "discord_applications",
        host: process.env.PROD_DB_HOSTNAME || "127.0.0.1",
        port: parseInt(process.env.PROD_DB_PORT || "3306"),
        dialect: "mariadb",
        models: [Applications, ApplicationResponses]
    });

    const client = new ApplicationBot();

    await client.login(process.env.BOT_TOKEN);
}

main();
