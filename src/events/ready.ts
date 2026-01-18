import { Events } from "discord.js";
import { CustomClient } from "../types/customClient";
import { FilteredWords, PrismaClient } from "../generated/prisma/client";

module.exports = {
	name: Events.ClientReady,
	once: true,
	async execute(client : CustomClient) {
		console.log(`Ready! Logged in as ${client.user?.tag}`);
		const prisma : PrismaClient = client.prisma;
		const cachedGuilds : {id:string, name:string}[] = client.guilds.cache.map((guild, id) => ({id:id,name:guild.name}));
		const dbGuilds : {id:string}[] = await prisma.guilds.findMany({ select: {id: true}});
		const differences : string[] = dbGuilds.filter((obj) => !(client.guilds.cache.has(obj.id))).map((obj) => obj.id);
		
		prisma.$transaction([
			prisma.guilds.createMany({data: cachedGuilds, skipDuplicates: true}),
			prisma.guilds.deleteMany({ where: {id: {in: differences}}})
		]).then(console.log)

		client.guilds.cache.forEach(async (guild) => {
			const filteredWords : FilteredWords[] = await prisma.filteredWords.findMany({ where: {guild_id: guild.id}})
			client.filteredWords.set(guild.id, filteredWords)
		})
	},
};