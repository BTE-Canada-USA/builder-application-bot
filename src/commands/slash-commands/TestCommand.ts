import BaseCommand from "../../BaseCommand";
import {ActionRowBuilder, ButtonBuilder, ButtonStyle, CommandInteraction, SlashCommandBuilder} from "discord.js";
import ApplicationBot from "../../ApplicationBot";

export default class TestCommand extends BaseCommand {
    constructor() {
        super();
    }

    getOptions(): SlashCommandBuilder {
        return new SlashCommandBuilder()
            .setName('test')
            .setDescription('For testing this bot')
    }

    run(bot: ApplicationBot, interaction: CommandInteraction): undefined {
        let foo = [];
        let count = 1
        for (let j = 0; j < 5; j++) {
            const row = new ActionRowBuilder<ButtonBuilder>()
            for (let i = 0; i < 5; i++) {
                const num = count;
                const button = new ButtonBuilder()
                    .setCustomId(num.toString())
                    .setLabel(num.toString())

                const comp = i + j;
                if (comp % 4 == 0) {
                    button.setStyle(ButtonStyle.Primary);
                } else if (comp % 4 == 1) {
                    button.setStyle(ButtonStyle.Secondary);
                } else if (comp % 4 == 2) {
                    button.setStyle(ButtonStyle.Success);
                } else {
                    button.setStyle(ButtonStyle.Danger);
                }

                row.addComponents(button);
                count++;
            }

            foo.push(row)
        }

        interaction.reply({components: foo})
    }
}