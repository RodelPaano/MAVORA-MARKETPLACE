import { useCallback, useState } from "react";

import { PosController } from "../controllers/pos.controller";
import type {
  PosProductLookupEntity,
  PosSaleEntity,
} from "../../domain/entities/pos.entity";
import type {
  PosBarcodeLookupInput,
  PosCreateSaleInput,
  PosQuickAddProductInput,
} from "../../domain/inputs/pos.inputs";

export function usePos() {
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const lookupBarcode = useCallback(
    async (
      input: PosBarcodeLookupInput,
    ): Promise<PosProductLookupEntity | null> => {
      setIsLookingUp(true);
      try {
        const result = await PosController.lookupBarcode(input);
        if (!result.success) throw new Error(result.error);
        return result.data;
      } finally {
        setIsLookingUp(false);
      }
    },
    [],
  );

  const quickAddProduct = useCallback(
    async (
      input: PosQuickAddProductInput,
    ): Promise<PosProductLookupEntity> => {
      setIsAddingProduct(true);
      try {
        const result = await PosController.quickAddProduct(input);
        if (!result.success) throw new Error(result.error);
        return result.data;
      } finally {
        setIsAddingProduct(false);
      }
    },
    [],
  );

  const createSale = useCallback(
    async (input: PosCreateSaleInput): Promise<PosSaleEntity> => {
      setIsSaving(true);
      try {
        const result = await PosController.createSale(input);
        if (!result.success) throw new Error(result.error);
        return result.data;
      } finally {
        setIsSaving(false);
      }
    },
    [],
  );

  return {
    lookupBarcode,
    quickAddProduct,
    createSale,
    isLookingUp,
    isAddingProduct,
    isSaving,
  };
}
