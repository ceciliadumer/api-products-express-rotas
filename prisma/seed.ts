import { prisma } from '../src/config/banco';

const produtos = [
    { nome: 'Notebook', preco: 3500, estoque: 10 },
    { nome: 'Mouse', preco: 80, estoque: 50 },
    { nome: 'Teclado', preco: 250, estoque: 30 },
    { nome: 'Monitor', preco: 1200, estoque: 15 },
    { nome: 'Mouse Pad', preco: 40, estoque: 100 },
    { nome: 'Webcam', preco: 300, estoque: 0 },
];
async function semear(): Promise<void> {
    await prisma.produto.deleteMany();                              // começa do zero
    await prisma.produto.createMany({ data: produtos });
    console.log(`${produtos.length} produtos cadastrados.`);
}
semear()
    .catch((erro) => {
        console.error(erro);
        process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());