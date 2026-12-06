import { BadRequestException, Injectable, type PipeTransform } from '@nestjs/common';

/**
 * Path ids are Java Longs. A non-numeric id is a 400 here (the Java service answers 500 for the type mismatch).
 */
@Injectable()
export class PositiveIdPipe implements PipeTransform<string, number> {
  transform(value: string): number {
    if (!/^[1-9]\d{0,15}$/.test(value)) throw new BadRequestException(`Invalid id: ${value}`);
    const id = Number(value);
    if (!Number.isSafeInteger(id)) throw new BadRequestException(`Invalid id: ${value}`);
    return id;
  }
}
