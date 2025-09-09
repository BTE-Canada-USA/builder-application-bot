import BaseInteractionListener from "../BaseInteractionListener";
import {MessageFlags, ModalSubmitInteraction} from "discord.js";
import ApplicationBot from "../ApplicationBot";
import ApplicationController from "../controllers/ApplicationController";

export default class ModalSubmit extends BaseInteractionListener {
    constructor() {
        super();
    }

    getInteraction(): string {
        return ModalSubmitInteraction.name
    }

    run(bot: ApplicationBot, interaction: ModalSubmitInteraction): undefined {
        // if we made it this far we can dismiss the modal
        interaction.deferReply();

        if (interaction.customId == 'application-start')
            bot.getController(ApplicationController).startModalSubmit(interaction)
    }
}