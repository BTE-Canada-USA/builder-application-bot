import BaseInteractionListener from "../BaseInteractionListener";
import {ButtonInteraction, MessageFlags} from "discord.js";
import ApplicationBot from "../ApplicationBot";
import ApplicationController from "../controllers/ApplicationController";

export default class SelectMenu extends BaseInteractionListener {
    constructor() {
        super();
    }

    getInteraction(): string {
        return ButtonInteraction.name
    }

    run(bot: ApplicationBot, interaction: ButtonInteraction): undefined {
        if (interaction.customId == 'confirm-builder-system')
            bot.getController(ApplicationController).confirmedSystem(interaction)
    }
}