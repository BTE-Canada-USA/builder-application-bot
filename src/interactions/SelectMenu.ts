import BaseInteractionListener from "../BaseInteractionListener";
import {MessageFlags, StringSelectMenuInteraction} from "discord.js";
import ApplicationBot from "../ApplicationBot";
import ApplicationController from "../controllers/ApplicationController";

export default class SelectMenu extends BaseInteractionListener {
    constructor() {
        super();
    }

    getInteraction(): string {
        return StringSelectMenuInteraction.name
    }

    run(bot: ApplicationBot, interaction: StringSelectMenuInteraction): undefined {
        if (interaction.customId == 'age')
            bot.getController(ApplicationController).ageSubmitted(interaction)
    }
}