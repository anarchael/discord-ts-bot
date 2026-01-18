import { Client, Collection } from "discord.js";
import { FilteredWords, PrismaClient } from "../generated/prisma/client";

export interface CustomClient extends Client {
    prisma: PrismaClient;
    commands: Collection<string, any>;
    filteredWords: Collection<string, Array<FilteredWords>>;
}