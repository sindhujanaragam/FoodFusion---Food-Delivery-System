package com.foodfusion.foodfusion.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Runs the automatic dispatch cycle so admins do not have to move orders or assign partners by hand. */
@Component
public class AutoDispatchScheduler {

    private final OrderService orderService;

    @Value("${foodfusion.dispatch.enabled:true}")
    private boolean enabled;
    @Value("${foodfusion.dispatch.auto-prepare-after-seconds:15}")
    private long prepareAfterSeconds;
    @Value("${foodfusion.dispatch.auto-ready-after-seconds:45}")
    private long readyAfterSeconds;
    @Value("${foodfusion.dispatch.accept-timeout-seconds:90}")
    private long acceptTimeoutSeconds;

    public AutoDispatchScheduler(OrderService orderService) {
        this.orderService = orderService;
    }

    @Scheduled(fixedDelayString = "${foodfusion.dispatch.interval-ms:5000}", initialDelay = 10000)
    public void tick() {
        if (!enabled) return;
        try {
            orderService.runAutoDispatchCycle(prepareAfterSeconds, readyAfterSeconds, acceptTimeoutSeconds);
        } catch (RuntimeException e) {
            System.err.println("Auto-dispatch cycle failed: " + e.getMessage());
        }
    }
}
