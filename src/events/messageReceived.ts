import { ChannelType, Colors, Events, Guild, Message, TextChannel } from "discord.js";
import { CustomClient } from "../types/customClient";
import { PrismaClient, Guilds } from "../generated/prisma/client";

async function getTextChannelById(logChannelId : string , guild : Guild, prisma : PrismaClient) : Promise<TextChannel | null> {
    let textChannel : TextChannel | null = null;
    if (logChannelId == null) {
        await guild.channels.create({ type: ChannelType.GuildText, name: "log-channel"}).then((channel) => {
            textChannel = channel;
            prisma.guilds.update({
                where : {id : guild.id},
                data: {log_channel: textChannel.id}
            })
        })
    } else {
        await guild.channels.fetch(logChannelId).then(async (channel) => await (textChannel = channel as TextChannel))
        .catch((_) => guild.channels.create({ type: ChannelType.GuildText, name: "log-channel"}).then(async (channel) => {
            textChannel = channel;
            await prisma.guilds.update({
                where : {id : guild.id},
                data: {log_channel: textChannel.id}
            })
        }))
    }
    return textChannel;
}

module.exports = {
    name : Events.MessageCreate,
    async execute(message : Message) {
        if(message.author.bot || message.guildId == null || message.guild == null || message.author == null) return;
        const client : CustomClient = message.client as CustomClient;
        const messageAuthor = message.author;
        const guild : Guild = message.guild; 
        const prisma : PrismaClient = (message.client as CustomClient).prisma
        const guildSettings : Guilds | null  = await prisma.guilds.findUnique({ where : { id : message.guildId}})
        if (guildSettings == null || guildSettings.log_channel == null) return;
        const logChannelId : string = guildSettings.log_channel;
        client.filteredWords.get(message.guildId)?.forEach(async (entry) => {
            if (message.content.includes(entry.word)) {
                const logChannel : TextChannel | null = await getTextChannelById(logChannelId, guild, prisma);
                let avatarUrl : string | null = messageAuthor.avatarURL()
                if (logChannel == null || avatarUrl == null) return;
                logChannel.send({
                    embeds: [{
                        thumbnail: {url: avatarUrl},
                        color: Colors.DarkRed,
                        fields: [{
                            name: "Mot filtré trouvé",
                            value: `Mot : ${entry.word}\nThème : ${(entry.theme != null) ? entry.theme : "Aucun"}\nMessage : ${message.content}`,
                            inline: true
                        }],
                    }],
                })
            }
        });
    }
}