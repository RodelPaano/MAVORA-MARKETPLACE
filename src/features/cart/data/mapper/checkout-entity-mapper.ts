import type {
  CheckoutAddressModel,
  CheckoutBranchModel,
  CheckoutBusinessModel,
  CheckoutDetailsModel,
  CheckoutWalletModel,
} from "../models/checkout-model";
import type {
  CheckoutAddressEntity,
  CheckoutBranchEntity,
  CheckoutBusinessEntity,
  CheckoutDetailsEntity,
  CheckoutWalletEntity,
} from "../../domain/entities/checkout.entity";

export function mapCheckoutBusinessModel(
  model: CheckoutBusinessModel,
): CheckoutBusinessEntity {
  return { ...model };
}

export function mapCheckoutBranchModel(
  model: CheckoutBranchModel,
): CheckoutBranchEntity {
  return {
    ...model,
    business: model.business ? mapCheckoutBusinessModel(model.business) : null,
  };
}

export function mapCheckoutWalletModel(
  model: CheckoutWalletModel,
): CheckoutWalletEntity {
  return { ...model };
}

export function mapCheckoutAddressModel(
  model: CheckoutAddressModel,
): CheckoutAddressEntity {
  return { ...model };
}

export function mapCheckoutDetailsModelToEntity(
  model: CheckoutDetailsModel,
): CheckoutDetailsEntity {
  return {
    cart: {
      ...model.cart,
      cartItems: model.cart.cartItems.map((item) => ({ ...item })),
    },
    branch: mapCheckoutBranchModel(model.branch),
    wallets: model.wallets.map(mapCheckoutWalletModel),
    addresses: model.addresses.map(mapCheckoutAddressModel),
  };
}

export function mapCheckoutBusinessEntity(
  entity: CheckoutBusinessEntity,
): CheckoutBusinessModel {
  return { ...entity };
}

export function mapCheckoutBranchEntity(
  entity: CheckoutBranchEntity,
): CheckoutBranchModel {
  return {
    ...entity,
    business: entity.business ? mapCheckoutBusinessEntity(entity.business) : null,
  };
}

export function mapCheckoutWalletEntity(
  entity: CheckoutWalletEntity,
): CheckoutWalletModel {
  return { ...entity };
}

export function mapCheckoutAddressEntity(
  entity: CheckoutAddressEntity,
): CheckoutAddressModel {
  return { ...entity };
}

export function mapCheckoutDetailsEntityToModel(
  entity: CheckoutDetailsEntity,
): CheckoutDetailsModel {
  return {
    cart: {
      ...entity.cart,
      cartItems: entity.cart.cartItems.map((item) => ({ ...item })),
    },
    branch: mapCheckoutBranchEntity(entity.branch),
    wallets: entity.wallets.map(mapCheckoutWalletEntity),
    addresses: entity.addresses.map(mapCheckoutAddressEntity),
  };
}
