import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client";
import { ambiente } from "./ambiente";


// O adaptador faz a conexão com o MySQL usando a URL do .env
const adaptador =  new PrismaMariaDb(ambiente.databaseUrl);

//Uma única instância para toda a aplicação
export const prisma = new PrismaClient({adapter: adaptador});