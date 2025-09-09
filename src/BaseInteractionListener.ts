import ApplicationBot from "./ApplicationBot";
import {BaseInteraction} from "discord.js";

export default abstract class BaseInteractionListener {

    abstract getInteraction(): string

    abstract run(bot: ApplicationBot, interaction: BaseInteraction): undefined;
}