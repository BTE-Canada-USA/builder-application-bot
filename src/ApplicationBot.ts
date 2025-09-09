import {Client, Collection, Events, GatewayIntentBits, MessageFlags} from "discord.js";
import path from "node:path";
import * as fs from "node:fs";
import BaseCommand from "./BaseCommand";
import BaseController from "./BaseController";
import BaseInteractionListener from "./BaseInteractionListener";

export default class ApplicationBot extends Client {
    commands: Collection<string, BaseCommand>
    controllers: Collection<string, BaseController>
    interactions: Collection<string, BaseInteractionListener>

    constructor() {
        super({
            intents: [
                GatewayIntentBits.Guilds
            ],
            presence: {
                status: 'online'
            }
        });

        // set up commands
        this.commands = new Collection();
        this.loadCommands();

        // set up controllers
        this.controllers = new Collection();
        this.loadControllers();

        // set up interactions
        this.interactions = new Collection();
        this.loadInteractions()

        this.once(Events.ClientReady, readyClient => {
            console.log(`Ready! Logged in as ${readyClient.user.tag}`);
        });

        // chat commands
        this.on(Events.InteractionCreate, interaction => {
            if (!interaction.isChatInputCommand()) {
                return;
            }
            const command = this.commands.get(interaction.commandName);

            if (!command) {
                console.error(`No command matching ${interaction.commandName} was found.`);
                return;
            }

            try {
                command.run(this, interaction);
            } catch (error) {
                console.error(error);
                if (interaction.replied || interaction.deferred) {
                    interaction.followUp({
                        content: 'There was an error while executing this command!',
                        flags: MessageFlags.Ephemeral
                    });
                } else {
                    interaction.reply({
                        content: 'There was an error while executing this command!',
                        flags: MessageFlags.Ephemeral
                    });
                }
            }
        })

        // other interaction events
        this.on(Events.InteractionCreate, interaction => {
            if (interaction.isChatInputCommand()) {
                return;
            }
            const type = interaction.constructor.name

            const i = this.interactions.get(type)

            if (!i) return;

            i.run(this, interaction);
        })
    }

    public getController<T extends BaseController>(type: new (...args: any[]) => T): T {
        const controller = this.controllers.find(controller => controller instanceof type) as T | undefined
        if (!controller) {
            throw new Error(`No controller found of type ${type.name}`)
        }
        return controller
    }

    private async loadCommands(): Promise<undefined> {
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
                    this.commands.set(command.getName(), command);
                } else {
                    throw new Error("Class in commands folder not a subclass of BaseCommand");
                }
            }
        }
    }

    private async loadControllers(): Promise<undefined> {
        const controllersPath = path.join(__dirname, 'controllers');

        const controllersFiles = fs.readdirSync(controllersPath).filter(file => file.endsWith('.js'));
        for (const file of controllersFiles) {
            const filePath = path.join(controllersPath, file);
            const importedClass = await import(filePath);
            const controller = new importedClass.default(this);

            // Set a new item in the Collection with the key as the command name and the value as the exported module
            if (controller instanceof BaseController) {
                this.controllers.set(controller.constructor.name, controller);
            } else {
                throw new Error("Class in controllers folder not a subclass of BaseController");
            }
        }
    }

    private async loadInteractions() {
        const interactionsPath = path.join(__dirname, 'interactions');

        const interactionsFiles = fs.readdirSync(interactionsPath).filter(file => file.endsWith('.js'));
        for (const file of interactionsFiles) {
            const filePath = path.join(interactionsPath, file);
            const importedClass = await import(filePath);
            const interactions = new importedClass.default(this);

            // Set a new item in the Collection with the key as the command name and the value as the exported module
            if (interactions instanceof BaseInteractionListener) {
                this.interactions.set(interactions.getInteraction(), interactions);
            } else {
                throw new Error("Class in interactions folder not a subclass of BaseInteractionListener");
            }
        }
    }
}