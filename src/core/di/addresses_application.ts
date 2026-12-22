import { commandBus, queryBus } from "./service_locator";
import { AddressesDataSource } from "@/features/addresses/data/datasources/addresses-data-source";
import { AddressesRepositoryImpl } from "@/features/addresses/data/repositories/addresses.repository.impl";
import {
  CreateAddressUseCase,
  DeleteAddressUseCase,
  FetchAddressesUseCase,
  SetDefaultAddressUseCase,
  UpdateAddressUseCase,
} from "@/features/addresses/domain/usecases/address-usecases";
import { CreateAddressCommand } from "@/features/addresses/application/commands/create-address/create-address.command";
import { CreateAddressHandler } from "@/features/addresses/application/commands/create-address/create-address.handler";
import { UpdateAddressCommand } from "@/features/addresses/application/commands/update-address/update-address.command";
import { UpdateAddressHandler } from "@/features/addresses/application/commands/update-address/update-address.handler";
import { DeleteAddressCommand } from "@/features/addresses/application/commands/delete-address/delete-address.command";
import { DeleteAddressHandler } from "@/features/addresses/application/commands/delete-address/delete-address.handler";
import { SetDefaultAddressCommand } from "@/features/addresses/application/commands/set-default-address/set-default-address.command";
import { SetDefaultAddressHandler } from "@/features/addresses/application/commands/set-default-address/set-default-address.handler";
import { GetAddressesQuery } from "@/features/addresses/application/queries/get-addresses/get-addresses.query";
import { GetAddressesHandler } from "@/features/addresses/application/queries/get-addresses/get-addresses.handler";

export function setupAddressesApplication(): void {
  if (commandBus.has(CreateAddressCommand)) return;

  const repository = new AddressesRepositoryImpl(new AddressesDataSource());
  const fetchAddresses = new FetchAddressesUseCase(repository);
  const createAddress = new CreateAddressUseCase(repository);
  const updateAddress = new UpdateAddressUseCase(repository);
  const deleteAddress = new DeleteAddressUseCase(repository);
  const setDefaultAddress = new SetDefaultAddressUseCase(repository);

  commandBus.register(CreateAddressCommand, new CreateAddressHandler(createAddress));
  commandBus.register(UpdateAddressCommand, new UpdateAddressHandler(updateAddress));
  commandBus.register(DeleteAddressCommand, new DeleteAddressHandler(deleteAddress));
  commandBus.register(
    SetDefaultAddressCommand,
    new SetDefaultAddressHandler(setDefaultAddress),
  );
  queryBus.register(GetAddressesQuery, new GetAddressesHandler(fetchAddresses));
}
