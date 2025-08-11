package com.nexevent.mapper;

import com.nexevent.dto.PaymentDto;
import com.nexevent.entities.Payment;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface PaymentMapper {

    @Mapping(source = "order.orderId", target = "orderId")
    PaymentDto toPaymentDto(Payment payment);
}
