import { Transform } from 'class-transformer';
import { IsBoolean, IsIn, IsInt, IsOptional, IsString, Matches, Max, Min } from 'class-validator';
import { DOMAIN_REGEX, TTL_DEFAULT, TTL_MAX, TTL_MIN, ZONE_STATUS_VALUES } from '../../LibrarieModele/ZoneRules';

// Lab7 - Ex. 3: modelul primit in Body-ul cererilor POST si PUT.
// Decoratorii class-validator sunt echivalentul atributelor [Required], [Range], [RegularExpression] din .NET.
// Alte campuri decat cele de mai jos (ex. id, createdAt) sunt respinse.
export class ZoneInputDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsString({ message: 'domainName este obligatoriu si trebuie sa fie text.' })
  @Matches(DOMAIN_REGEX, { message: 'domainName nu este un nume de domeniu valid (ex. exemplu.ro).' })
  domainName: string;

  @IsInt({ message: 'ownerId este obligatoriu si trebuie sa fie un numar intreg.' })
  @Min(1, { message: 'ownerId trebuie sa fie pozitiv.' })
  ownerId: number;

  @IsOptional()
  @IsIn(ZONE_STATUS_VALUES, { message: `status trebuie sa fie unul dintre: ${ZONE_STATUS_VALUES.join(', ')}.` })
  status: string = 'active';

  @IsOptional()
  @IsInt({ message: 'defaultTtl trebuie sa fie un numar intreg.' })
  @Min(TTL_MIN, { message: `defaultTtl trebuie sa fie cel putin ${TTL_MIN}.` })
  @Max(TTL_MAX, { message: `defaultTtl trebuie sa fie cel mult ${TTL_MAX}.` })
  defaultTtl: number = TTL_DEFAULT;

  @IsOptional()
  @IsBoolean({ message: 'dnssecEnabled trebuie sa fie true sau false.' })
  dnssecEnabled: boolean = false;

  // ZoneInputDto -> datele pentru accesor (AddEntity / UpdateEntity)
  toEntityData() {
    return {
      userId: this.ownerId,
      domainName: this.domainName,
      status: this.status,
      defaultTtl: this.defaultTtl,
      dnssecEnabled: this.dnssecEnabled,
    };
  }
}
