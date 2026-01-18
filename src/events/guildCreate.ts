import { Events, Guild } from "discord.js";
import { CustomClient } from "../types/customClient";
import { PrismaClient } from "../generated/prisma/client";

module.exports = {
    name : Events.GuildCreate,
    async execute(guild : Guild) {
        const prisma : PrismaClient = (guild.client as CustomClient).prisma;
        console.log(`Joined ${guild} (id=${guild.id}). Adding it to the database....`);
        prisma.guilds.create({ data : { id : guild.id, name : guild.name} }).then(() => console.log(`Successfully added ${guild} to database.`));
    }
}