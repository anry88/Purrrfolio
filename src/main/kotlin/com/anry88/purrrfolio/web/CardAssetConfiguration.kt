package com.anry88.purrrfolio.web

import org.springframework.context.annotation.Configuration
import org.springframework.http.CacheControl
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer
import java.time.Duration

@Configuration(proxyBeanMethods = false)
class CardAssetConfiguration : WebMvcConfigurer {
    override fun addResourceHandlers(registry: ResourceHandlerRegistry) {
        registry.addResourceHandler("/assets/cards/**")
            .addResourceLocations("classpath:/static/assets/cards/")
            .setCacheControl(CacheControl.maxAge(Duration.ofHours(1)).sMaxAge(Duration.ofDays(1)).cachePublic())
    }
}
