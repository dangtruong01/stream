import { ApiProperty } from '@nestjs/swagger';
import { IsEthereumChecksumAddress } from '@shared/decorators/validators/address.validator';

export class GetNonceRequestDto {
    @ApiProperty({ description: 'address of who want to login' })
    @IsEthereumChecksumAddress()
    address: string;
}

export class GetNonceResponseDto {
    @ApiProperty()
    nonce: string;
}
