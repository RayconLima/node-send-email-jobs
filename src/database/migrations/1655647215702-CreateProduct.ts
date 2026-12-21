import {MigrationInterface, QueryRunner, Table, TableForeignKey} from "typeorm";

export class CreateProduct1655647215702 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name:"products",
                columns: [
                    {
                        name:"id",
                        type:"uuid",
                        isPrimary:true,
                        generationStrategy:"uuid"
                    },
                    {
                        name:"name",
                        type:"varchar"
                    },
                    {
                        name:"price",
                        type:"decimal"
                    },
                    {
                        name:"categoryId",
                        type:"uuid"
                    },
                    {
                        name:"description",
                        type:"varchar"
                    },
                ]
            }),
            true
        );

        await queryRunner.createForeignKey(
            "products", 
            new TableForeignKey({
                name: "FK_products_category",
                columnNames:["categoryId"],
                referencedColumnNames:["id"],
                referencedTableName:"categories"
            })
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropForeignKey("products","FK_products_category");
        await queryRunner.dropTable('products');
    }

}
