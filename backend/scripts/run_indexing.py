import asyncio
from app.jobs.indexing import indexing_job


async def main():
    print("🚀 Triggering vector indexing script...")
    result = await indexing_job.index_all_products()
    print(f"✅ Indexing job completed: {result}")


if __name__ == "__main__":
    asyncio.run(main())
