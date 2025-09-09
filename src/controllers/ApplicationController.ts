import BaseController from "../BaseController";
import {
    ActionRowBuilder,
    ButtonBuilder,
    ButtonInteraction,
    ButtonStyle,
    ChannelType,
    CommandInteraction,
    EmbedBuilder,
    MessageFlags,
    ModalBuilder,
    ModalSubmitInteraction,
    PrivateThreadChannel,
    StringSelectMenuBuilder,
    StringSelectMenuInteraction,
    StringSelectMenuOptionBuilder,
    TextChannel,
    TextInputBuilder,
    TextInputStyle,
    ThreadAutoArchiveDuration
} from "discord.js";
import ApplicationBot from "../ApplicationBot";
import Applications from "../db/models/Applications";
import {ApplicationStatus} from "../data/ApplicationStatus";

export default class ApplicationController extends BaseController {
    constructor(bot: ApplicationBot) {
        super(bot);
    }

    async start(interaction: CommandInteraction) {
        // check if there is already an application
        if (await this.verifyNoCurrentApplication(interaction)) return

        const modal = new ModalBuilder()
            .setCustomId('application-start')
            .setTitle('New Builder Application');

        // Create the text input components
        const minecraftUsername = new TextInputBuilder()
            .setCustomId('minecraftUsername')
            // The label is the prompt the user sees for this input
            .setLabel("What's your Minecraft username?")
            // Short means only a single line of text
            .setStyle(TextInputStyle.Short);

        // Create the text input components
        const joinReason = new TextInputBuilder()
            .setCustomId('joinReason')
            // The label is the prompt the user sees for this input
            .setLabel("Why do you want to join?")
            // Short means only a single line of text
            .setStyle(TextInputStyle.Paragraph);

        // Create the text input components
        const locationPlan = new TextInputBuilder()
            .setCustomId('locationPlan')
            // The label is the prompt the user sees for this input
            .setLabel("Where do you want to build?")
            // Short means only a single line of text
            .setStyle(TextInputStyle.Paragraph);

        const firstRow = new ActionRowBuilder<TextInputBuilder>().addComponents(minecraftUsername)
        const secondRow = new ActionRowBuilder<TextInputBuilder>().addComponents(joinReason)
        const thirdRow = new ActionRowBuilder<TextInputBuilder>().addComponents(locationPlan)

        modal.addComponents(firstRow, secondRow, thirdRow)

        await interaction.showModal(modal)
    }

    async startModalSubmit(interaction: ModalSubmitInteraction) {
        // check if there is already an application
        if (await this.verifyNoCurrentApplication(interaction)) return

        const minecraftUsername = interaction.fields.getTextInputValue('minecraftUsername')
        const joinReason = interaction.fields.getTextInputValue('joinReason')
        const locationPlan = interaction.fields.getTextInputValue('locationPlan')

        // data validation???

        // create application
        const application = await Applications.create({
            userId: interaction.user.id,
            status: ApplicationStatus.NEW
        })

        // get tickets channel
        const ticketsChannel = await this.bot.channels.fetch("1309051108706095164");

        if (!ticketsChannel) return
        if (!(ticketsChannel instanceof TextChannel)) return

        // create ticket channel
        const ticketChannel = await ticketsChannel.threads.create({
            name: interaction.user.globalName!,
            type: ChannelType.PrivateThread,
            autoArchiveDuration: ThreadAutoArchiveDuration.OneWeek
        })

        // add the creator to the thread
        await ticketChannel.members.add(interaction.user)

        // add reviewers to the thread
        // TODO

        // update application with ticket thread id
        application.channelId = ticketChannel.id;
        await application.save()

        // tell the message to stop thinking
        await interaction.deleteReply()

        // create responses and associate with application
        await application.$create('response', {
            field: 'minecraftUsername',
            value: minecraftUsername
        })
        await application.$create('response', {
            field: 'joinReason',
            value: joinReason
        })
        await application.$create('response', {
            field: 'locationPlan',
            value: locationPlan
        })

        // start next question
        const select = new StringSelectMenuBuilder()
            .setCustomId('age')
            .setPlaceholder('Age')

        const minAge = 8;
        for (let i = minAge; i < minAge + 25; i++) {
            let text = i.toString()
            if (i == minAge) {
                text = i + " or under"
            }
            if (i == minAge + 25 - 1) {
                text = i + " or over"
            }

            select.addOptions(new StringSelectMenuOptionBuilder()
                .setLabel(text)
                .setValue(i.toString()));
        }

        const row = new ActionRowBuilder<StringSelectMenuBuilder>()
            .addComponents(select);

        const ticketEmbed = new EmbedBuilder()
            .setTitle('New Builder Application')
            .setDescription(`${interaction.user.toString()}
            We have different rules for builders of different ages. Please be accurate so we can assist you appropriately.`)


        await ticketChannel.send({
            embeds: [ticketEmbed],
            components: [row],
        })
    }

    async ageSubmitted(interaction: StringSelectMenuInteraction) {
        const age = interaction.values[0]

        // yeet anything related to them and just alert the staff
        if (parseInt(age) < 13) {
            await Applications.destroy({
                where: {userId: interaction.user.id},
                force: true
            })

            const ticketEmbed = new EmbedBuilder()
                .setTitle('New Builder Application')
                .setDescription(`Thank you. A staff member will assist you soon.`)

            await interaction.update({embeds: [ticketEmbed], components: []});

            // TODO: Alert the application staff that someone under 13 has tried to create an application
            (interaction.channel as PrivateThreadChannel).send(`@reviewers This ticket needs attention`);
        }

        // Get the application
        let application = await Applications.findOne({
            where: {
                userId: interaction.user.id
            }
        })

        // Make sure the application exists
        if (!application) {
            const ticketEmbed = new EmbedBuilder()
                .setTitle('New Builder Application')
                .setDescription(`Application not found`)
            interaction.update({embeds: [ticketEmbed], components: []})

            return
        }

        // Add the age to the application
        await application.$create('response', {
            field: 'age',
            value: age
        })

        const confirmButton = new ButtonBuilder()
            .setCustomId('confirm-builder-system')
            .setLabel('Confirm')
            .setStyle(ButtonStyle.Primary)

        const row = new ActionRowBuilder<ButtonBuilder>()
            .addComponents(confirmButton);

        const ticketEmbed = new EmbedBuilder()
            .setTitle('New Builder Application')
            .setDescription(`Lastly, please confirm that you have read our builder system and understand it`)
        interaction.update({embeds: [ticketEmbed], components: [row]})
    }

    async confirmedSystem(interaction: ButtonInteraction) {

    }

    private async verifyNoCurrentApplication(interaction: CommandInteraction | ModalSubmitInteraction) {
        const app = await Applications.findOne({
            where: {userId: interaction.user.id}
        });

        // verify the person doesn't already have an application
        if (app != null) {
            const channel = await this.bot.channels.fetch(app.channelId)

            await interaction.reply({
                content: "You already have an application open: " + channel?.toString(),
                flags: MessageFlags.Ephemeral
            });
            return true;
        }

        return false;
    }
}