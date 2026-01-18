import { Events, Guild, Collection } from "discord.js";
import { CustomClient } from "../types/customClient";
import { FilteredWords, Guilds, PrismaClient } from "../generated/prisma/client";

module.exports = {
	name: Events.ClientReady,
	once: true,
	async execute(client : CustomClient) {
		console.log(`Ready! Logged in as ${client.user?.tag}`);
		const prisma : PrismaClient = client.prisma;
		const cachedGuilds : Collection<string, Guild> = client.guilds.cache;
		const dbGuilds : Guilds[] = await prisma.guilds.findMany();
		const dbMappedGuilds : Map<string, Guilds> = new Map(dbGuilds.map((g) => [g.id, g]))
		const differences : Map<string, Guild | Guilds> = cachedGuilds.difference(dbMappedGuilds as Collection<string, Guilds>)
		
		prisma.$transaction(async (tx) => {
			differences.forEach(async (object, id) => {
				if(object instanceof Guild) {
					await tx.guilds.create({
						data : {
							id: object.id,
							name: object.name
						}
					})
					console.log(`${object.name} has been added to the database.`)
					
				} else {
					await tx.guilds.delete({ where: {id: object.id}})
					console.log(`${object.name} has been deleted from the database.`)
				}
			})
		})

		cachedGuilds.forEach(async (guild) => {
			const filteredWords : FilteredWords[] = await prisma.filteredWords.findMany({ where: {guild_id: guild.id}})
			client.filteredWords.set(guild.id, filteredWords)
		})
	},
};