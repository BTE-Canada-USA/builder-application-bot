import path from "node:path";
import fs from "node:fs";
import BaseCommand from "./BaseCommand";
import {REST, Routes} from "discord.js";

require('dotenv').config()

async function deploy() {
    const commands = [];

    const foldersPath = path.join(__dirname, 'commands');
    const commandFolders = fs.readdirSync(foldersPath);

    for (const folder of commandFolders) {
        const commandsPath = path.join(foldersPath, folder);
        const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));
        for (const file of commandFiles) {
            const filePath = path.join(commandsPath, file);
            const importedClass = await import(filePath);
            const command = new importedClass.default();

            // Set a new item in the Collection with the key as the command name and the value as the exported module
            if (command instanceof BaseCommand) {
                commands.push(command.getOptions().toJSON());
            } else {
                throw new Error("Class in commands folder not a subclass of BaseCommand");
            }
        }
    }

    let token = ""
    if (process.env.BOT_TOKEN != undefined)
        token = process.env.BOT_TOKEN;

    let clientId = ""
    if (process.env.CLIENT_ID != undefined)
        clientId = process.env.CLIENT_ID;

    const rest = new REST().setToken(token);

    // and deploy your commands!
    try {
        console.log(`Started refreshing ${commands.length} application (/) commands.`);

        // The put method is used to fully refresh all commands in the guild with the current set
        const data = await rest.put(
            Routes.applicationCommands(clientId),
            {body: commands},
        );

        if (!Array.isArray(data)) {
            return;
        }

        console.log(`Successfully reloaded ${data.length} application (/) commands.`);
    } catch (error) {
        // And of course, make sure you catch and log any errors!
        console.error(error);
    }
}

deploy();


