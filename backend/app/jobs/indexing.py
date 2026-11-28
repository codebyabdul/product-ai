from typing import Dict, List
from app.core.logging import logger
from app.repositories.embeddings import embedding_repository
from app.repositories.products import product_repository
from app.schemas.product import ProductFilter
from app.ai.embeddings.registry import embedding_registry


class IndexingJob:
    """Asynchronous background job for indexing product catalogs into vector embeddings."""

    async def index_all_products(self) -> Dict[str, int]:
        logger.info("Starting product vector indexing job...")
        filter_params = ProductFilter(page=1, page_size=100)
        products, total = await product_repository.list_products(filter_params)
        
        provider = embedding_registry.get()
        indexed_count = 0

        for product in products:
            text_to_embed = f"{product.title}. {product.description}. Brand: {product.brand or 'N/A'}"
            vectors = await provider.embed_texts([text_to_embed])
            if vectors:
                await embedding_repository.save_embedding(
                    product_id=product.id,
                    vector=vectors[0],
                    metadata={"title": product.title, "price": product.price, "brand": product.brand},
                )
                indexed_count += 1

        logger.info(f"Indexing completed: {indexed_count}/{total} products vectorized.")
        return {"total_products": total, "indexed": indexed_count}


indexing_job = IndexingJob()
