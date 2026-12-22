import { PosDataSourceImpl } from "@/features/pos/data/datasources/pos-data-source";
import { PosRepositoryImpl } from "@/features/pos/data/repositories/pos_repository_impl";
import { CreatePosSaleUseCase } from "@/features/pos/domain/usecases/command/create_pos_sale_usecase";
import { QuickAddPosProductUseCase } from "@/features/pos/domain/usecases/command/quick_add_pos_product_usecase";
import { LookupPosBarcodeUseCase } from "@/features/pos/domain/usecases/query/lookup_pos_barcode_usecase";

const posDataSource = new PosDataSourceImpl();
const posRepository = new PosRepositoryImpl(posDataSource);

export const posUseCases = {
  lookupBarcode: new LookupPosBarcodeUseCase(posRepository),
  quickAddProduct: new QuickAddPosProductUseCase(posRepository),
  createSale: new CreatePosSaleUseCase(posRepository),
};
