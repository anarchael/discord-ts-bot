import { SlashCommandBuilder, ChatInputCommandInteraction, MessageFlags, ChannelType, TextChannel } from "discord.js";
import { CustomClient } from "../types/customClient";
import { FilteredWords } from "../generated/prisma/client";

module.exports = {
    data : new SlashCommandBuilder()
    .setName("filtered-words")
    .setDescription("Allows to add filtered words to the database.")
    .addSubcommandGroup((subcommandGroup) => subcommandGroup
        .setName("manage")
        .setDescription("Manage filtered words")
        .addSubcommand((subcommand) => subcommand
            .setName("add")
            .setDescription("Adds a word to the filtered word database")
            .addStringOption((option) => option.setName("word").setDescription("Word to filter.").setRequired(true))
            .addStringOption((option) => option.setName("theme").setDescription("Theme of the word")
    )   )
        .addSubcommand((subcommand) => subcommand
            .setName("delete")
            .setDescription("Deletes a word from the filtered word database")
            .addStringOption((option) => option.setName("word").setDescription("Word to delete from the filter").setRequired(true))
        )
    )
    .addSubcommandGroup((subcommandGroup) => subcommandGroup
        .setName("log-channel")
        .setDescription("Manage the log channel")
        .addSubcommand((subcommand) => subcommand.setName("set").setDescription("Set the log channel")
            .addChannelOption((channelOption) => channelOption.setName("channel").setDescription("Channel to log into").addChannelTypes(ChannelType.GuildText).setRequired(true))
        )
    ),
    async execute(interaction : ChatInputCommandInteraction) {
        const commandOptions = interaction.options;
        if (commandOptions === undefined || interaction.guildId === null) 
            return interaction.followUp({ content : "Une erreur a eu lieu lors de l'exécution de la commande", flags: [MessageFlags.Ephemeral]});
        const commandSubcommandGroup = commandOptions.getSubcommandGroup()
        const prisma = (interaction.client as CustomClient).prisma;
        const word : string | null = commandOptions.getString("word")
        let filteredWord : FilteredWords
        if(commandSubcommandGroup === "manage" && word !== null) {
            let filteredWord : FilteredWords
            switch(commandOptions.getSubcommand()) {
                case "add":
                    filteredWord = await prisma.filteredWords.create({ data: {
                        guild: {connect: {id: interaction.guildId}},
                        word: word,
                        theme: commandOptions.getString("theme")
                    }
                    })
                    return interaction.reply({ content: `${filteredWord.word} a été ajouté à la base de données`, flags: [MessageFlags.Ephemeral]})
                case "delete":
                    filteredWord = await prisma.filteredWords.delete({ where : {word}})
                    return interaction.reply({ content: `${filteredWord.word} a été supprimé de la base de données`, flags: [MessageFlags.Ephemeral]})
                default:
                    return interaction.followUp({ content: "Une erreur a eu lieu lors de l'éxécution de la commande"})
            }
        }
        if (commandSubcommandGroup === "log-channel" && commandOptions.getChannel("channel") !== null) {
            switch(commandOptions.getSubcommand()) {
                case "set":
                    const channel : TextChannel = commandOptions.getChannel("channel") as TextChannel
                    await prisma.guilds.update({ where: {id: interaction.guildId}, data: {log_channel: channel.id}})
                    return interaction.reply({ content: "Salon de log mis à jour !", flags: [MessageFlags.Ephemeral]})
                default:
                    return interaction.followUp({ content: "Une erreur a eu lieu lors de l'éxécution de la commande"})
            }
        }
    }
}