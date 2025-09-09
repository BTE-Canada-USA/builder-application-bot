import {CommandInteraction, SlashCommandBuilder} from "discord.js";
import ApplicationBot from "./ApplicationBot";

export default abstract class BaseCommand {

    getName(): string {
        return this.getOptions().name;
    }

    abstract getOptions(): SlashCommandBuilder

    abstract run(bot: ApplicationBot, interaction: CommandInteraction): undefined;
}