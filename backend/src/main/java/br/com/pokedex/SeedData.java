package br.com.pokedex;

import com.mongodb.client.model.UpdateOptions;
import java.nio.charset.StandardCharsets;
import java.util.List;
import org.bson.Document;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.io.ClassPathResource;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "pokedex.seed", havingValue = "true")
public class SeedData implements CommandLineRunner {
    private final MongoTemplate mongo;

    public SeedData(MongoTemplate mongo) {
        this.mongo = mongo;
    }

    @Override
    public void run(String... args) throws Exception {
        String json = new ClassPathResource("pokedex-seed.json").getContentAsString(StandardCharsets.UTF_8);
        Document data = Document.parse(json);
        for (String name : List.of("types", "trainers", "pokemons")) {
            var collection = mongo.getCollection(name);
            for (Document item : data.getList(name, Document.class)) {
                collection.updateOne(new Document("_id", item.getInteger("_id")),
                        new Document("$setOnInsert", item), new UpdateOptions().upsert(true));
            }
        }
    }
}
