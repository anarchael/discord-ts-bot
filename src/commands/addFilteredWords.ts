import { SlashCommandBuilder, ChatInputCommandInteraction, MessageFlags } from "discord.js";
import { CustomClient } from "../types/customClient";

module.exports = {
    data : new SlashCommandBuilder()
    .setName("add-filtered-words")
    .setDescription("Allows to add filtered words to the database.")
    .addStringOption((option) => option.setName("word").setDescription("Word to filter.").setRequired(true))
    .addStringOption((option) => option.setName("theme").setDescription("Theme of the word")),
    async execute(interaction : ChatInputCommandInteraction) {
        const commandOptions = interaction.options;
        if (commandOptions === undefined) return;
        const prisma = (interaction.client as CustomClient).prisma;
        if (commandOptions !== undefined && commandOptions.get("word") === null) {
            return interaction.followUp({ content : "Une erreur a eu lieu lors de l'exécution de la commande", flags: [MessageFlags.Ephemeral]});
        }
        if (interaction.guildId == null) return;
        const filteredWord = await prisma.filteredWords.create({
            data : {
                word : commandOptions.get("word")?.value as string,
                theme : commandOptions.get("theme")?.value as string,
                guild : {connect: { id : interaction.guildId }},
            }
        });
        (interaction.client as CustomClient).filteredWords.get(interaction.guildId)?.push(filteredWord)
        return interaction.reply({ 
            content : `${filteredWord.word} ${(filteredWord.theme != null) ? `(thème : ${filteredWord.theme})` : ""} a été ajouté à la base de données`, 
            flags : [MessageFlags.Ephemeral]
        }).then(console.log)
    }
}