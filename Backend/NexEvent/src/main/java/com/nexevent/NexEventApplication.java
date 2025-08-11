package com.nexevent;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.ComponentScan;

@SpringBootApplication
@ComponentScan(basePackages = "com.nexevent")
public class NexEventApplication {

	public static void main(String[] args) {
		SpringApplication.run(NexEventApplication.class, args);
	}

}
