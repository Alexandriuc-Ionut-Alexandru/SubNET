import { Expose } from 'class-transformer';

// Lab8: utilizatorul, asa cum il vede front-end-ul (doar ce trebuie pentru lista de proprietari)
export class UserDto {
  @Expose() id: number;
  @Expose() fullName: string;
  @Expose() email: string;
}
