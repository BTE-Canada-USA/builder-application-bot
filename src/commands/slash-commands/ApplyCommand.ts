import BaseCommand from "../../BaseCommand";
import {ButtonStyle, CommandInteraction, SlashCommandBuilder} from "discord.js";
import ApplicationBot from "../../ApplicationBot";
import ApplicationController from "../../controllers/ApplicationController";

export default class ApplyCommand extends BaseCommand {
    constructor() {
        super();
    }

    getOptions(): SlashCommandBuilder {
        return new SlashCommandBuilder()
            .setName('apply')
            .setDescription('Starts an application')
    }

    run(bot: ApplicationBot, interaction: CommandInteraction): undefined {
        bot.getController(ApplicationController).start(interaction)
    }
}