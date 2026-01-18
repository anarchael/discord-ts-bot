import { Events, Guild } from "discord.js";
import { CustomClient } from "../types/customClient";
import { PrismaClient } from "../generated/prisma/client";

module.exports = {
    name : Events.GuildDelete,
    async execute(guild : Guild) {
        const prisma : PrismaClient = (guild.client as CustomClient).prisma
        console.log(`Bot was removed from ${guild} (id=${guild.id}). Unregistering it from the databse....`)
        prisma.guilds.delete({ where : {id : guild.id}}).then((_) => console.log(`${guild.name} has been successfully deleted from the database`))
    }
}