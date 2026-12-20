from typing import Dict
from app.core.logging import logger
from app.repositories.embeddings import embedding_repository
from app.repositories.products import product_repository
from app.schemas.embedding import EmbeddingRequest
from app.schemas.product import ProductFilter
from app.services.embeddings import embedding_service


class IndexingJob:
    """Asynchronous background job for indexing product catalogs into vector embeddings."""

    async def index_all_products(self) -> Dict[str, int]:
        logger.info("Starting product vector indexing job...")
        filter_params = ProductFilter(page=1, page_size=100)
        products, total = await product_repository.list_products(filter_params)

        indexed_count = 0

        for product in products:
            brand_name = product.brand.name if product.brand else "N/A"
            summary = f"{product.short_description} " if product.short_description else ""
            text_to_embed = f"{product.title}. {summary}{product.description}. Brand: {brand_name}"
            embedding = await embedding_service.generate_embeddings(
                EmbeddingRequest(data=text_to_embed)
            )
            if embedding and embedding.embeddings:
                await embedding_repository.save_embedding(
                    product_id=product.id,
                    vector=embedding.embeddings[0],
                    metadata={
                        "title": product.title,
                        "price": product.price,
                        "brand_id": product.brand_id,
                        "brand": product.brand.name if product.brand else None,
                        "model": embedding.model,
                    },
                )
                indexed_count += 1

        logger.info(f"Indexing completed: {indexed_count}/{total} products vectorized.")
        return {"total_products": total, "indexed": indexed_count}


indexing_job = IndexingJob()
